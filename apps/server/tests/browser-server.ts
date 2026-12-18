import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { fileURLToPath } from 'node:url';

import shows from '../../web/tests/browser/night-shows.json' with { type: 'json' };
import { createApp } from '../src/app';
import { ShowCatalog, TvMazeClient } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';


const catalog = new ShowCatalog({
  api: new TvMazeClient({
    transport: async (url) => {
      const path = new URL(url instanceof Request ? url.url : url.toString());
      const rows = shows.map((s) => ({
        id: s.id,
        name: s.en,
        genres: s.genres,
        premiered: s.year + '-01-01',
        summary: s.summary,
        rating: { average: s.rating },
        image: { medium: s.poster },
      }));
      if (path.pathname === '/search/shows') {
        return Response.json(rows.map((show) => ({ show })));
      }
      const row = rows.find((r) => String(r.id) === path.pathname.split('/').at(-1));

      return row ? Response.json(row) : new Response(null, { status: 404 });
    },
  }),
});
const api = createApp({
  catalog,
  favorites: new FavoritesStore(),
  flagAdmin: { username: process.env.FLAG_ADMIN_USER, password: process.env.FLAG_ADMIN_PASSWORD },
});
const site = new Hono();

site.use('/api/*', async (c) => await api.fetch(c.req.raw));

site.use(
  '*',
  serveStatic({
    root: fileURLToPath(new URL('../../web/.rsbuild/browser-tests/', import.meta.url)),
    // oxlint-disable-next-line project/object-parameters -- Hono передаёт путь и контекст позиционно.
    onFound: (_, c) => c.header('Content-Security-Policy', process.env.TEST_DOCUMENT_CSP),
    rewriteRequestPath: (path) =>
      ['/login', '/favorites', '/admin/analytics', '/tickets/upcoming'].includes(path) ||
      /^\/tickets\/buy\/[1-9][0-9]*$/.test(path)
        ? '/index.html'
        : path,
  }),
);

serve(
  { fetch: site.fetch, hostname: '127.0.0.1', port: Number(process.env.BROWSER_API_PORT ?? 4818) },
  (address) => process.send?.(address.port),
);
