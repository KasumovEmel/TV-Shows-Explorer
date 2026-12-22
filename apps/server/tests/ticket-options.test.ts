import assert from 'node:assert/strict';
import test from 'node:test';

import { createApp } from '../src/app';
import { ShowCatalog } from '../src/catalog';
import { FavoritesStore } from '../src/favorites';
import { FeatureFlags } from '../src/featureFlags';
import { requestLogin } from './requestLogin';


void test('если покупку отключили во время загрузки сериала, API не выдаёт сеансы', async () => {
  const featureFlags = new FeatureFlags({ isTicketPurchaseEnabled: true });
  const catalog = new ShowCatalog({
    api: {
      search: async () => [],
      byId: async (id) => {
        featureFlags.merge({ isTicketPurchaseEnabled: false });

        return { id, originalTitle: 'Night Flight', genres: [] };
      },
    },
  });
  const app = createApp({ catalog, featureFlags, favorites: new FavoritesStore() });
  const login = await requestLogin({ app, email: 'buyer@example.test' });
  const cookie = login.headers.get('set-cookie')!.split(';')[0];
  const response = await app.request('/api/tickets/options/1', { headers: { cookie } });

  assert.equal(featureFlags.isEnabled('isTicketPurchaseEnabled'), false);
  assert.equal(response.status, 404);
});
