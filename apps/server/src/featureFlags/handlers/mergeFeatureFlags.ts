import type { MergeFeatureFlagsContext } from '../../generated/routes.context';
import type { ServerEnv } from '../../types';


export function mergeFeatureFlags(c: MergeFeatureFlagsContext<ServerEnv>) {
  c.var.favorites.requireEmail(c.var.token);
  const site = c.req.header('Sec-Fetch-Site');
  if (site && site !== 'none' && site !== 'same-origin') {
    return c.json({ code: 'forbidden', message: 'Cross-origin request refused' }, 403);
  }
  const mediaType = c.req.header('Content-Type')?.split(';')[0]?.trim().toLowerCase();
  if (mediaType !== 'application/json') {
    return c.json({ code: 'unsupported_media_type', message: 'Expected application/json' }, 415);
  }

  return c.json(c.var.featureFlags.merge(c.req.valid('json')));
}
