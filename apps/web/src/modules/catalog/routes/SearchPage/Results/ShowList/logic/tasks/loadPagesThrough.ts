import type { LoadPagesThroughParams } from '../types/LoadPagesThroughParams';


export async function loadPagesThrough({
  criteria,
  signal,
  nextPage,
  totalPages,
  getTarget,
  append,
  loadPage,
}: LoadPagesThroughParams) {
  for (let page = nextPage; page <= totalPages && page <= getTarget(); page++) {
    signal.throwIfAborted();
    const result = await loadPage({ criteria: { ...criteria, page }, signal });
    signal.throwIfAborted();
    if (result.page !== page) {
      throw new Error('Unexpected search result page');
    }
    append(result);
  }
}
