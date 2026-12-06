import { serve } from '@hono/node-server';

import { AnalyticsStore } from './analytics';
import { createApp } from './app';
import { ShowCatalog } from './catalog';
import { FavoritesStore } from './favorites';
import { cache, favorite, sessions } from './storage';


const store = new FavoritesStore({ storage: favorite, sessions });
const catalog = new ShowCatalog({ storage: cache });
const app = createApp({
  catalog,
  favorites: store,
  analytics: new AnalyticsStore(),
  flagAdmin: { username: process.env.FLAG_ADMIN_USER, password: process.env.FLAG_ADMIN_PASSWORD },
  isCookieSecure: process.env.NODE_ENV === 'production',
});
const timer = setInterval(() => {
  catalog.prune();
  store.prune();
}, 60_000);
timer.unref();
const server = serve({
  fetch: app.fetch,
  hostname: '127.0.0.1',
  port: Number(process.env.PORT ?? 3001),
});

function close() {
  clearInterval(timer);
  server.close();
  if ('closeAllConnections' in server) {
    server.closeAllConnections();
  }
}

process.once('SIGTERM', close);
process.once('SIGINT', close);
