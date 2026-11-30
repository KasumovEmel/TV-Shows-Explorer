import type { MiddlewareHandler } from 'hono';


// Hono's JSON validator recognises application/json, but browsers send application/csp-report.
export const normalizeCspReport: MiddlewareHandler =
  // oxlint-disable-next-line project/object-parameters -- Hono передаёт контекст и next отдельно.
  async (c, next) => {
    const mediaType = c.req.header('Content-Type')?.split(';')[0]?.trim().toLowerCase();
    if (mediaType === 'application/csp-report') {
      const headers = new Headers(c.req.raw.headers);
      headers.set('Content-Type', 'application/json');
      c.req.raw = new Request(c.req.raw, { headers });
    } else if (mediaType !== 'application/json') {
      return c.body(null, 415);
    }
    await next();
  };
