import { bodyLimit } from 'hono/body-limit';
import { createMiddleware } from 'hono/factory';

import { ApiFailure } from '../../errors';
import type { ServerEnv } from '../../types';


export const limitAnalyticsBody = bodyLimit({
  maxSize: 2 * 1024,
  onError: () => {
    throw new ApiFailure({
      status: 413,
      code: 'payload_too_large',
      message: 'Analytics event exceeds 2 KiB',
    });
  },
});

export const validateAnalyticsMediaType = createMiddleware<ServerEnv>(
  // oxlint-disable-next-line project/object-parameters -- Hono передаёт контекст и next отдельно.
  async (c, next) => {
    const mediaType = c.req.header('Content-Type')?.split(';')[0]?.trim().toLowerCase();
    if (mediaType !== 'application/json') {
      throw new ApiFailure({
        status: 415,
        code: 'unsupported_media_type',
        message: 'Expected application/json',
      });
    }
    await next();
  },
);
