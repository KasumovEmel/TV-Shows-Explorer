import type { HoldRequestsParams, ReleaseRequest } from './types';


export async function holdRequests({ page, pattern }: HoldRequestsParams) {
  const requested = page.waitForRequest(pattern);
  let release!: ReleaseRequest;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await pending;
    await route.continue();
  });

  return { requested, release };
}
